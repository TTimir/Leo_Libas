using Leo_Libas.Model;

namespace Leo_Libas.Core.Manager
{
    public interface IWebsiteSettingManager
    {
        Task<List<WebsiteSettingModel>> Get_Website_Setting_List(int Admin_ID);
        Task<int> AddUpdate_Website_Setting(WebsiteSettingAddModel model);
        int Delete_Website_Setting(int Admin_ID, int Setting_ID);
    }
}
