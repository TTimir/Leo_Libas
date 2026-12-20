using static Leo_Libas.Models.CommonModel;

namespace Leo_Libas.Core.Services
{
    public interface ICommon
    {
        string GetAppsettings(string key);
        T GetAppsettings<T>(string key);
        Task<List<string>> UpsertImageModelsAsync(List<UpsertImageModel> images);
        Task UpsertImageAsync(List<UpsertImageModel> images);
    }
}
