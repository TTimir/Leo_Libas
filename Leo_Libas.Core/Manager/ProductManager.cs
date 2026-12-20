using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using System.Text.Json;
using static Leo_Libas.Model.SP_Input_Models;

namespace Leo_Libas.Core.Manager
{
    public class ProductManager : IProductManager
    {
        private readonly IDataManager _dataManager;
        private readonly IAppLogger _logger;
        private readonly IHelperService _helperService;

        public ProductManager(IDataManager dataManager, IAppLogger logger, IHelperService helperService)
        {
            _dataManager = dataManager;
            _logger = logger;
            _helperService = helperService;
        }

        public async Task<List<SareeModel>> GetSaree_List(int Admin_ID)
        {
            try
            {
                SP_Get_Saree_List sp = new SP_Get_Saree_List
                {
                    Admin_ID = Admin_ID
                };
                var result = await _dataManager.ExecuteSPGetListAsync<SareeModel, SP_Get_Saree_List>(sp);
                return result;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Saree_List Manager");
                throw;
            }
        }

        public async Task<int> AddUpdate_Saree(SareeAddModel model)
        {
            int ReturnValue = 0;
            try
            {
                SP_Add_Update_Saree sp = new SP_Add_Update_Saree
                {
                    Admin_ID = model.Admin_ID,
                    Product_ID = model.Product_ID,
                    ProductName = model.ProductName,
                    SlugName = _helperService.Slugify(model.ProductName),
                    Product_Code = model.Product_Code,
                    Short_Description = model.Short_Description,
                    Description = model.Description,
                    Price = model.Price,
                    DisplayPrice = model.DisplayPrice,
                    Status = model.Status,
                    ProductDetailsJson = model.ProductDetails,
                    CategoryIdsJson = JsonSerializer.Serialize(model.Category_IDs ?? new List<int>()),
                    ImagesJson = model.ImagesJson ?? "[]"
                };
                await _dataManager.ExecuteSPGetSingleAsync<SareeAddModel, SP_Add_Update_Saree>(sp);
                ReturnValue = sp.Product_ID;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Saree Manager");
                throw;
            }
        }

        public int Delete_Saree(int Admin_ID, int Product_ID)
        {
            int ReturnValue = 0;
            try
            {
                SP_Delete_Saree sp = new SP_Delete_Saree
                {
                    Admin_ID = Admin_ID,
                    Product_ID = Product_ID
                };
                _dataManager.ExecuteSP(sp);
                ReturnValue = sp.ReturnValue;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Saree Manager");
                throw;
            }
        }
    }
}
