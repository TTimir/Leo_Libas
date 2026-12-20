using Leo_Libas.Core;
using Leo_Libas.Core.Manager;
using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using Leo_Libas.Model.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Text.Json;
using static Leo_Libas.Models.CommonModel;

namespace CRM_Panel.Controllers
{
    [ApiController]
    [Route("api")]
    [Authorize]
    public class ProductController : Controller
    {
        private readonly IProductManager _product;
        private readonly IAppLogger _logger;
        private readonly IHelperService _helperService;
        private readonly ICommon _common;

        public ProductController(IProductManager product, IAppLogger logger, IHelperService helperService, ICommon common)
        {
            _product = product;
            _logger = logger;
            _helperService = helperService;
            _common = common;
        }

        [Route("GetAppSetting")]
        [HttpPost]
        public IActionResult Get_App_Setting([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var key = obj?["Key"]?.Value<string>();
                if (string.IsNullOrWhiteSpace(key))
                {
                    return BadRequest(new { error = "Key is required" });
                }
                return Json(_helperService.GetAppsettings(key));
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_App_Setting Controller");
                throw;
            }
        }

        [Route(ActionName.Get_Saree_List)]
        [HttpPost]
        public async Task<IActionResult> Get_Saree_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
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
            try
            {
                List<string> imageList = new List<string>();
                List<UpsertImageModel> upsertImages = new List<UpsertImageModel>();
                if (model.Images != null)
                {
                    upsertImages = model.Images?.Select(image => new UpsertImageModel
                    {
                        FileName = image.FileName,
                        UploadType = UploadType.Image_1,
                        Base64 = image.Base64,
                        FileSize = image.FileSize
                    }).ToList() ?? new List<UpsertImageModel>();

                    imageList = await _common.UpsertImageModelsAsync(upsertImages);
                    model.ImagesJson = JsonSerializer.Serialize(imageList);
                }
                var returnVal = await _product.AddUpdate_Saree(model);
                if (returnVal > 0)
                {
                    await _common.UpsertImageAsync(upsertImages);
                }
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
