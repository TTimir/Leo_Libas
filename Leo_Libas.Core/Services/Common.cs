using Microsoft.Extensions.Configuration;

namespace Leo_Libas.Core.Services
{
    public class Common : ICommon
    {
        private readonly IConfiguration _configuration;
        public Common(IConfiguration configuration)
        {
            _configuration = configuration;
        }
        public string GetAppsettings(string key)
        {
            return _configuration[key];
        }

        public static string Slugify(string value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return string.Empty;
            }
            var chars = value.Trim().ToLowerInvariant().Select(c => char.IsLetterOrDigit(c) ? c : '-').ToArray();
            return string.Join('-', new string(chars).Split('-', StringSplitOptions.RemoveEmptyEntries));
        }
    }
}
