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
    }
}
