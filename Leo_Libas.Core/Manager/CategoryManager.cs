using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using static Leo_Libas.Model.SP_Input_Models;

namespace Leo_Libas.Core.Manager
{
    public class CategoryManager : ICategoryManager
    {
        private readonly IDataManager _dataManager;
        private readonly IAppLogger _logger;

        public CategoryManager(IDataManager dataManager, IAppLogger logger)
        {
            _dataManager = dataManager;
            _logger = logger;
        }

        public async Task<List<CategoryModel>> Get_Category_List(int Admin_ID)
        {
            try
            {
                SP_Get_Category_List sp = new SP_Get_Category_List
                {
                    Admin_ID = Admin_ID
                };
                return await _dataManager.ExecuteSPGetListAsync<CategoryModel, SP_Get_Category_List>(sp);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Category_List Manager");
                throw;
            }
        }

        public async Task<int> AddUpdate_Category(CategoryAddModel model)
        {
            int ReturnValue = 0;
            try
            {
                SP_Add_Update_Category sp = new SP_Add_Update_Category
                {
                    Admin_ID = model.Admin_ID,
                    Category_ID = model.Category_ID,
                    ParentCategory_ID = model.ParentCategory_ID,
                    Category_Name = model.Category_Name,
                    Description = model.Description,
                    DisplayOrder = model.DisplayOrder,
                    IsActive = model.IsActive,
                    IsDraft = model.IsDraft
                };
                await _dataManager.ExecuteSPGetSingleAsync<CategoryAddModel, SP_Add_Update_Category>(sp);
                ReturnValue = sp.Category_ID;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Category Manager");
                throw;
            }
        }

        public int Delete_Category(int Admin_ID, int Category_ID)
        {
            int ReturnValue = 0;
            try
            {
                SP_Delete_Category sp = new SP_Delete_Category
                {
                    Admin_ID = Admin_ID,
                    Category_ID = Category_ID
                };
                _dataManager.ExecuteSP(sp);
                ReturnValue = sp.ReturnValue;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Category Manager");
                throw;
            }
        }
    }
}
