using Leo_Libas.Core;
using Leo_Libas.Core.Manager;
using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using Leo_Libas.Model.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;

namespace CRM_Panel.Controllers
{
    [ApiController]
    [Route("api")]
    [Authorize]
    public class ProductController : Controller
    {
        private readonly IProductManager _product;
        private readonly IAppLogger _logger;

        public ProductController(IProductManager product, IAppLogger logger)
        {
            _product = product;
            _logger = logger;
        }

        [Route(ActionName.Get_Saree_List)]
        [HttpPost]
        public async Task<IActionResult> Get_Saree_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            _logger.LogInfo("Get_Saree_List");
            try
            {
                var returnVal = await _product.GetSaree_List(obj["Admin_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Saree_List Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Add_Update_Saree)]
        [HttpPost]
        public async Task<IActionResult> AddUpdate_Saree(SareeAddModel model)
        {
            _logger.LogInfo("AddUpdate_Saree");
            try
            {
                var returnVal = await _product.AddUpdate_Saree(model);
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Saree Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Delete_Saree)]
        [HttpPost]
        public IActionResult Delete_Saree([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            _logger.LogInfo("Delete_Saree");
            try
            {
                var returnVal = _product.Delete_Saree(obj["Admin_ID"].Value<int>(), obj["Product_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Saree Controller");
                throw;
            }
            return Ok();
        }
    }
}
