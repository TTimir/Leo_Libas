using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using static Leo_Libas.Model.SP_Input_Models;

namespace Leo_Libas.Core.Manager
{
    public class HomeSectionManager : IHomeSectionManager
    {
        private readonly IDataManager _dataManager;
        private readonly IAppLogger _logger;
        private readonly IHelperService _helperService;

        public HomeSectionManager(IDataManager dataManager, IAppLogger logger, IHelperService helperService)
        {
            _dataManager = dataManager;
            _logger = logger;
            _helperService = helperService;
        }

        public async Task<List<HomeSectionModel>> Get_Home_Section_List(int Admin_ID)
        {
            try
            {
                SP_Get_Home_Section_List sp = new SP_Get_Home_Section_List
                {
                    Admin_ID = Admin_ID
                };
                return await _dataManager.ExecuteSPGetListAsync<HomeSectionModel, SP_Get_Home_Section_List>(sp);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Home_Section_List Manager");
                throw;
            }
        }

        public async Task<int> AddUpdate_Home_Section(HomeSectionAddModel model)
        {
            int ReturnValue = 0;
            try
            {
                string sectionKey = _helperService.Slugify(model.SectionName);
                model.SectionKey = sectionKey;
                SP_Add_Update_Home_Section sp = new SP_Add_Update_Home_Section
                {
                    Admin_ID = model.Admin_ID,
                    Section_ID = model.Section_ID,
                    SectionName = model.SectionName,
                    SectionKey = sectionKey,
                    Description = model.Description,
                    DisplayOrder = model.DisplayOrder,
                    ProductLimit = model.ProductLimit,
                    IsActive = model.IsActive,
                    IsDraft = model.IsDraft
                };
                await _dataManager.ExecuteSPGetSingleAsync<HomeSectionAddModel, SP_Add_Update_Home_Section>(sp);
                ReturnValue = sp.Section_ID;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Home_Section Manager");
                throw;
            }
        }

        public int Delete_Home_Section(int Admin_ID, int Section_ID)
        {
            int ReturnValue = 0;
            try
            {
                SP_Delete_Home_Section sp = new SP_Delete_Home_Section
                {
                    Admin_ID = Admin_ID,
                    Section_ID = Section_ID
                };
                _dataManager.ExecuteSP(sp);
                ReturnValue = sp.ReturnValue;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Home_Section Manager");
                throw;
            }
        }

        public async Task<List<HomeSectionProductModel>> Get_Home_Section_Product_List(int Admin_ID)
        {
            try
            {
                SP_Get_Home_Section_Product_List sp = new SP_Get_Home_Section_Product_List
                {
                    Admin_ID = Admin_ID
                };
                return await _dataManager.ExecuteSPGetListAsync<HomeSectionProductModel, SP_Get_Home_Section_Product_List>(sp);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Home_Section_Product_List Manager");
                throw;
            }
        }

        public async Task<int> AddUpdate_Home_Section_Product(HomeSectionProductAddModel model)
        {
            int ReturnValue = 0;
            try
            {
                SP_Add_Update_Home_Section_Product sp = new SP_Add_Update_Home_Section_Product
                {
                    Admin_ID = model.Admin_ID,
                    ID = model.ID,
                    Section_ID = model.Section_ID,
                    Product_ID = model.Product_ID,
                    DisplayOrder = model.DisplayOrder,
                    IsActive = model.IsActive
                };
                await _dataManager.ExecuteSPGetSingleAsync<HomeSectionProductAddModel, SP_Add_Update_Home_Section_Product>(sp);
                ReturnValue = sp.ID;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Home_Section_Product Manager");
                throw;
            }
        }

        public int Delete_Home_Section_Product(int Admin_ID, int ID)
        {
            int ReturnValue = 0;
            try
            {
                SP_Delete_Home_Section_Product sp = new SP_Delete_Home_Section_Product
                {
                    Admin_ID = Admin_ID,
                    ID = ID
                };
                _dataManager.ExecuteSP(sp);
                ReturnValue = sp.ReturnValue;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Home_Section_Product Manager");
                throw;
            }
        }
    }
}
