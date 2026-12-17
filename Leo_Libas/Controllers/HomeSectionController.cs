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
    public class HomeSectionController : Controller
    {
        private readonly IHomeSectionManager _homeSection;
        private readonly IAppLogger _logger;

        public HomeSectionController(IHomeSectionManager homeSection, IAppLogger logger)
        {
            _homeSection = homeSection;
            _logger = logger;
        }

        [Route(ActionName.Get_Home_Section_List)]
        [HttpPost]
        public async Task<IActionResult> Get_Home_Section_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = await _homeSection.Get_Home_Section_List(obj["Admin_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Home_Section_List Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Add_Update_Home_Section)]
        [HttpPost]
        public async Task<IActionResult> AddUpdate_Home_Section(HomeSectionAddModel model)
        {
            try
            {
                var returnVal = await _homeSection.AddUpdate_Home_Section(model);
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Home_Section Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Delete_Home_Section)]
        [HttpPost]
        public IActionResult Delete_Home_Section([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = _homeSection.Delete_Home_Section(obj["Admin_ID"].Value<int>(), obj["Section_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Home_Section Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Get_Home_Section_Product_List)]
        [HttpPost]
        public async Task<IActionResult> Get_Home_Section_Product_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = await _homeSection.Get_Home_Section_Product_List(obj["Admin_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Home_Section_Product_List Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Add_Update_Home_Section_Product)]
        [HttpPost]
        public async Task<IActionResult> AddUpdate_Home_Section_Product(HomeSectionProductAddModel model)
        {
            try
            {
                var returnVal = await _homeSection.AddUpdate_Home_Section_Product(model);
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Home_Section_Product Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Delete_Home_Section_Product)]
        [HttpPost]
        public IActionResult Delete_Home_Section_Product([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = _homeSection.Delete_Home_Section_Product(obj["Admin_ID"].Value<int>(), obj["ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Home_Section_Product Controller");
                throw;
            }
            return Ok();
        }
    }
}
