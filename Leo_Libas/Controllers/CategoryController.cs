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
    public class CategoryController : Controller
    {
        private readonly ICategoryManager _category;
        private readonly IAppLogger _logger;

        public CategoryController(ICategoryManager category, IAppLogger logger)
        {
            _category = category;
            _logger = logger;
        }

        [Route(ActionName.Get_Category_List)]
        [HttpPost]
        public async Task<IActionResult> Get_Category_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = await _category.Get_Category_List(obj["Admin_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Category_List Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Add_Update_Category)]
        [HttpPost]
        public async Task<IActionResult> AddUpdate_Category(CategoryAddModel model)
        {
            try
            {
                var returnVal = await _category.AddUpdate_Category(model);
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Category Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Delete_Category)]
        [HttpPost]
        public IActionResult Delete_Category([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = _category.Delete_Category(obj["Admin_ID"].Value<int>(), obj["Category_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Category Controller");
                throw;
            }
            return Ok();
        }
    }
}
