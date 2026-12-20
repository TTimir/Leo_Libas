namespace Leo_Libas.Core.Services
{
    public class HelperService : IHelperService
    {
        private readonly ICommon _common;
        public HelperService(ICommon common)
        {
            _common = common;
        }

        public string GetAppsettings(string key)
        {
            return _common.GetAppsettings(key);
        }

        public T GetAppsettings<T>(string key)
        {
            return _common.GetAppsettings<T>(key);
        }

        public string Slugify(string value)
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
