namespace Leo_Libas.Core.Services
{
    public interface IHelperService
    {
        string GetAppsettings(string key);
        T GetAppsettings<T>(string key);
        string Slugify(string value);
    }
}
