using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using System.Text;
using static Leo_Libas.Models.CommonModel;

namespace Leo_Libas.Core.Services
{
    public class Common : ICommon
    {
        private readonly string[] _allowedImageExtensions = [".jpg", ".jpeg", ".png"];
        private long _allowedMaxImageSizeBytes = 5 * 1024 * 1024;

        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _env;

        public Common(IConfiguration configuration, IWebHostEnvironment env)
        {
            _configuration = configuration;
            _env = env;
            _allowedImageExtensions = GetAllowedImageExtensions();
            _allowedMaxImageSizeBytes = GetMaxImageSizeBytes();
        }

        public string GetAppsettings(string key)
        {
            return _configuration[key];
        }

        public T GetAppsettings<T>(string key)
        {
            var value = _configuration[key];
            if (string.IsNullOrEmpty(value))
            {
                return default!;
            }
            var targetType = Nullable.GetUnderlyingType(typeof(T)) ?? typeof(T);
            if (targetType == typeof(string))
            {
                return (T)(object)value;
            }
            return (T)Convert.ChangeType(value, targetType);
        }

        public async Task<List<string>> UpsertImageModelsAsync(List<UpsertImageModel> images)
        {
            var fileNames = new List<string>();
            foreach (var image in images)
            {
                if (image == null)
                {
                    continue;
                }
                if (!string.IsNullOrWhiteSpace(image.Base64) && !string.IsNullOrWhiteSpace(image.FileName))
                {
                    var newFileName = await GetNewFileNameAsync(image);
                    if (!string.IsNullOrWhiteSpace(newFileName))
                    {
                        image.FileName = newFileName;
                        fileNames.Add(newFileName);
                    }
                }
                else if (!string.IsNullOrWhiteSpace(image.FileName))
                {
                    var existingFileName = Path.GetFileName(image.FileName);
                    if (!string.IsNullOrWhiteSpace(existingFileName))
                    {
                        fileNames.Add(existingFileName);
                    }
                }
            }
            return fileNames;
        }

        public async Task UpsertImageAsync(List<UpsertImageModel> images)
        {
            var uploadDir = GetUploadDir();
            Directory.CreateDirectory(uploadDir);

            foreach (var image in images)
            {
                if (image == null || string.IsNullOrWhiteSpace(image.Base64) || string.IsNullOrWhiteSpace(image.FileName))
                {
                    continue;
                }

                if (image.FileSize <= 0 || image.FileSize > _allowedMaxImageSizeBytes)
                {
                    throw new ArgumentException($"File size exceeds {_allowedMaxImageSizeBytes / (1024 * 1024)} MB");
                }

                var commaIndex = image.Base64.IndexOf(',');
                var data = commaIndex > 0 ? image.Base64.Substring(commaIndex + 1) : image.Base64;

                byte[] bytes;
                try
                {
                    bytes = Convert.FromBase64String(data);
                }
                catch (FormatException)
                {
                    throw new ArgumentException("Invalid image data");
                }

                var extension = Path.GetExtension(image.FileName).ToLowerInvariant();
                if (!IsAllowedFileContent(extension, bytes))
                {
                    throw new ArgumentException($"File content does not match allowed file type '{extension}'");
                }

                var filePath = Path.Combine(uploadDir, image.FileName);
                await File.WriteAllBytesAsync(filePath, bytes);
            }
        }

        private Task<string> GetNewFileNameAsync(UpsertImageModel image)
        {
            var fileName = Path.GetFileName(image?.FileName ?? string.Empty);
            if (string.IsNullOrWhiteSpace(fileName))
            {
                return Task.FromResult(string.Empty);
            }
            image.FileName = fileName;

            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(extension) || !IsValidExtension(extension))
            {
                return Task.FromResult(string.Empty);
            }

            if (File.Exists(Path.Combine(GetUploadDir(), fileName)))
            {
                return Task.FromResult(fileName);
            }

            return Task.FromResult(GetFileName(extension));
        }

        private string GetUploadDir()
        {
            var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            return Path.Combine(webRoot, "uploads", "products");
        }

        private string GetFileName(string extension)
        {
            return $"{Guid.NewGuid():N}{extension}";
        }

        private bool IsValidExtension(string ext)
        {
            return _allowedImageExtensions.Contains(ext.ToLowerInvariant());
        }

        private static bool IsAllowedFileContent(string extension, byte[] bytes)
        {
            if (bytes == null || bytes.Length == 0)
            {
                return false;
            }

            switch (extension)
            {
                case ".png":
                    return StartsWith(bytes, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A);
                case ".jpg":
                case ".jpeg":
                    return StartsWith(bytes, 0xFF, 0xD8, 0xFF);
                case ".gif":
                    return StartsWith(bytes, 0x47, 0x49, 0x46, 0x38);
                case ".bmp":
                    return StartsWith(bytes, 0x42, 0x4D);
                case ".webp":
                    return StartsWith(bytes, 0x52, 0x49, 0x46, 0x46) && bytes.Length > 11 &&
                        bytes[8] == 0x57 && bytes[9] == 0x45 && bytes[10] == 0x42 && bytes[11] == 0x50;
                case ".pdf":
                    return StartsWith(bytes, 0x25, 0x50, 0x44, 0x46);
                case ".zip":
                    return StartsWith(bytes, 0x50, 0x4B, 0x03, 0x04) ||
                        StartsWith(bytes, 0x50, 0x4B, 0x05, 0x06) ||
                        StartsWith(bytes, 0x50, 0x4B, 0x07, 0x08);
                case ".svg":
                    return GetHeaderText(bytes).TrimStart().StartsWith('<');
                case ".json":
                    var jsonText = GetHeaderText(bytes).TrimStart();
                    return jsonText.StartsWith('{') || jsonText.StartsWith('[');
                case ".txt":
                case ".csv":
                    return IsPrintableText(bytes);
                default:
                    return true;
            }
        }

        private static bool StartsWith(byte[] bytes, params byte[] signature)
        {
            if (bytes.Length < signature.Length)
            {
                return false;
            }
            for (var i = 0; i < signature.Length; i++)
            {
                if (bytes[i] != signature[i])
                {
                    return false;
                }
            }
            return true;
        }

        private static string GetHeaderText(byte[] bytes, int maxBytes = 64)
        {
            var length = Math.Min(bytes.Length, maxBytes);
            return Encoding.UTF8.GetString(bytes, 0, length);
        }

        private static bool IsPrintableText(byte[] bytes)
        {
            var length = Math.Min(bytes.Length, 64);
            for (var i = 0; i < length; i++)
            {
                var b = bytes[i];
                if (b < 0x20 && b != 0x09 && b != 0x0A && b != 0x0D)
                {
                    return false;
                }
            }
            return true;
        }

        private string[] GetAllowedImageExtensions()
        {
            var extensions = (GetAppsettings("AllowedImageExtensions") ?? string.Empty)
                .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Select(e => e.StartsWith('.') ? e : "." + e)
                .Select(e => e.ToLowerInvariant())
                .ToArray();
            return extensions.Length > 0 ? extensions : _allowedImageExtensions;
        }

        private long GetMaxImageSizeBytes()
        {
            var maxSizeSetting = GetAppsettings("MaxImageSize");
            return long.TryParse(maxSizeSetting, out var parsedSize) && parsedSize > 0
                ? parsedSize
                : _allowedMaxImageSizeBytes;
        }
    }
}
