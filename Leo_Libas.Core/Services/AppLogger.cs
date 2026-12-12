using System.Text;

namespace Leo_Libas.Core.Services
{
    public enum LogFolder
    {
        Info,
        Error,
        Exception
    }

    public class AppLogger : IAppLogger
    {
        private readonly string _logDirectory;
        private readonly TimeSpan _rollInterval;
        private readonly long _maxFileSizeBytes;
        private const string Separator = "================";
        private readonly object _lock = new object();
        private readonly Dictionary<LogFolder, string?> _currentPaths = new();
        private readonly Dictionary<LogFolder, DateTime> _currentFileStarts = new();
        private int _serial;
        private DateTime _serialDate = DateTime.MinValue;

        public AppLogger(TimeSpan? rollInterval = null, long maxFileSizeBytes = 10 * 1024 * 1024)
        {
            _logDirectory = Path.Combine(Directory.GetCurrentDirectory(), "Logs");
            if (!Directory.Exists(_logDirectory)) Directory.CreateDirectory(_logDirectory);
            if (!Directory.Exists(_logDirectory + "\\" + LogFolder.Info)) Directory.CreateDirectory(_logDirectory + "\\" + LogFolder.Info);
            if (!Directory.Exists(_logDirectory + "\\" + LogFolder.Error)) Directory.CreateDirectory(_logDirectory + "\\" + LogFolder.Error);
            if (!Directory.Exists(_logDirectory + "\\" + LogFolder.Exception)) Directory.CreateDirectory(_logDirectory + "\\" + LogFolder.Exception);

            _rollInterval = rollInterval ?? TimeSpan.FromHours(1);
            _maxFileSizeBytes = maxFileSizeBytes;
        }

        public void LogInfo(string message)
        {
            Write(LogFolder.Info, "INFO", message);
        }

        public void LogError(string message)
        {
            Write(LogFolder.Error, "ERROR", message);
        }

        public void LogException(Exception ex, string? message = null)
        {
            var sb = new StringBuilder();
            if (!string.IsNullOrWhiteSpace(message))
            {
                sb.AppendLine(message);
            }
            sb.AppendLine(ex?.ToString());
            Write(LogFolder.Exception, "EXCEPTION", sb.ToString().TrimEnd());
        }

        private void Write(LogFolder folder, string level, string message)
        {
            try
            {
                Append(GetLogFilePath(folder), $"[{Timestamp()}] => [{level}] {message}{Environment.NewLine}{Separator}");
            }
            catch
            {
            }
        }

        private void Append(string path, string line)
        {
            try
            {
                lock (_lock)
                {
                    File.AppendAllText(path, line + Environment.NewLine);
                }
            }
            catch
            {
            }
        }

        private string GetLogFilePath(LogFolder folder)
        {
            lock (_lock)
            {
                var now = DateTime.Now;
                if (_currentPaths.TryGetValue(folder, out var current) && current != null && !ShouldRoll(folder, now))
                {
                    return current;
                }

                var today = now.Date;
                if (_serialDate != today)
                {
                    _serialDate = today;
                    _serial = 0;
                }
                _serial++;

                var path = _logDirectory + "\\" + folder + "\\" + $"Log_{now:yyyy}_{now:MM}_{now:dd}_{now:HH}_{now:mm}_{now:ss}_{_serial:D3}.log";
                _currentPaths[folder] = path;
                _currentFileStarts[folder] = now;
                return path;
            }
        }

        private bool ShouldRoll(LogFolder folder, DateTime now)
        {
            if (now - _currentFileStarts[folder] >= _rollInterval)
            {
                return true;
            }
            try
            {
                var info = new FileInfo(_currentPaths[folder]!);
                return info.Exists && info.Length >= _maxFileSizeBytes;
            }
            catch
            {
                return false;
            }
        }

        private static string Timestamp()
        {
            return DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff");
        }
    }
}
