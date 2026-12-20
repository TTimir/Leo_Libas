using Leo_Libas.Core;
using Leo_Libas.Core.Manager;
using Leo_Libas.Core.Services;
using Leo_Libas.Model;
using Leo_Libas.Model.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using static Leo_Libas.Models.CommonModel;

namespace CRM_Panel.Controllers
{
    [ApiController]
    [Route("api")]
    [Authorize]
    public class WebsiteSettingController : Controller
    {
        private readonly IWebsiteSettingManager _websiteSetting;
        private readonly IAppLogger _logger;
        private readonly ICommon _common;

        public WebsiteSettingController(IWebsiteSettingManager websiteSetting, IAppLogger logger, ICommon common)
        {
            _websiteSetting = websiteSetting;
            _logger = logger;
            _common = common;
        }

        [Route(ActionName.Get_Website_Setting_List)]
        [HttpPost]
        public async Task<IActionResult> Get_Website_Setting_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = await _websiteSetting.Get_Website_Setting_List(obj["Admin_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Get_Website_Setting_List Controller");
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Add_Update_Website_Setting)]
        [HttpPost]
        public async Task<IActionResult> AddUpdate_Website_Setting(WebsiteSettingAddModel model)
        {
            try
            {
                List<UpsertImageModel> upsertImages = new List<UpsertImageModel>();

                model.DesktopImageUrl = await ResolveImageAsync(model.DesktopImageBase64, model.DesktopImageFileName, model.DesktopImageFileSize, model.DesktopImageUrl, upsertImages);
                model.MobileImageUrl = await ResolveImageAsync(model.MobileImageBase64, model.MobileImageFileName, model.MobileImageFileSize, model.MobileImageUrl, upsertImages);

                var returnVal = await _websiteSetting.AddUpdate_Website_Setting(model);
                if (returnVal > 0)
                {
                    await _common.UpsertImageAsync(upsertImages);
                }
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "AddUpdate_Website_Setting Controller");
                throw;
            }
            return Ok();
        }

        private async Task<string> ResolveImageAsync(string base64, string fileName, long fileSize, string existingUrl, List<UpsertImageModel> upsertImages)
        {
            if (string.IsNullOrWhiteSpace(base64) || string.IsNullOrWhiteSpace(fileName))
            {
                return existingUrl;
            }

            var image = new UpsertImageModel
            {
                FileName = fileName,
                UploadType = UploadType.Image_1,
                Base64 = base64,
                FileSize = fileSize
            };
            upsertImages.Add(image);

            var fileNames = await _common.UpsertImageModelsAsync(new List<UpsertImageModel> { image });
            return fileNames.FirstOrDefault() ?? existingUrl;
        }

        [Route(ActionName.Delete_Website_Setting)]
        [HttpPost]
        public async Task<IActionResult> Delete_Website_Setting([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var adminId = obj["Admin_ID"].Value<int>();
                var settingId = obj["Setting_ID"].Value<int>();

                var returnVal = _websiteSetting.Delete_Website_Setting(adminId, settingId);
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                _logger.LogException(ex, "Delete_Website_Setting Controller");
                throw;
            }
            return Ok();
        }
    }
}
