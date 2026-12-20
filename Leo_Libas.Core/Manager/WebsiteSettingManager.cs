using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using static Leo_Libas.Model.SP_Input_Models;

namespace Leo_Libas.Core.Manager
{
    public class WebsiteSettingManager : IWebsiteSettingManager
    {
        private readonly IDataManager _dataManager;
        private readonly IAppLogger _logger;

        public WebsiteSettingManager(IDataManager dataManager, IAppLogger logger)
        {
            _dataManager = dataManager;
            _logger = logger;
        }

        public async Task<List<WebsiteSettingModel>> Get_Website_Setting_List(int Admin_ID)
        {
            try
            {
                SP_Get_Website_Setting_List sp = new SP_Get_Website_Setting_List
                {
                    Admin_ID = Admin_ID
                };
                return await _dataManager.ExecuteSPGetListAsync<WebsiteSettingModel, SP_Get_Website_Setting_List>(sp);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Website_Setting_List Manager");
                throw;
            }
        }

        public async Task<int> AddUpdate_Website_Setting(WebsiteSettingAddModel model)
        {
            int ReturnValue = 0;
            try
            {
                SP_Add_Update_Website_Setting sp = new SP_Add_Update_Website_Setting
                {
                    Admin_ID = model.Admin_ID,
                    Setting_ID = model.Setting_ID,
                    SettingKey = model.SettingKey,
                    SettingValue = model.SettingValue,
                    DesktopImageUrl = model.DesktopImageUrl,
                    MobileImageUrl = model.MobileImageUrl,
                    IsActive = model.IsActive
                };
                await _dataManager.ExecuteSPGetSingleAsync<WebsiteSettingAddModel, SP_Add_Update_Website_Setting>(sp);
                ReturnValue = sp.Setting_ID;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Website_Setting Manager");
                throw;
            }
        }

        public int Delete_Website_Setting(int Admin_ID, int Setting_ID)
        {
            int ReturnValue = 0;
            try
            {
                SP_Delete_Website_Setting sp = new SP_Delete_Website_Setting
                {
                    Admin_ID = Admin_ID,
                    Setting_ID = Setting_ID
                };
                _dataManager.ExecuteSP(sp);
                ReturnValue = sp.ReturnValue;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Website_Setting Manager");
                throw;
            }
        }
    }
}
