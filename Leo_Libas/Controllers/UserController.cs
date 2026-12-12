using Leo_Libas.Core;
using Leo_Libas.Core.Repository;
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
    public class UserController : Controller
    {
        private readonly IUserManager _user;

        public UserController(IUserManager user)
        {
            _user = user;
        }

        [Route(ActionName.Get_User_List)]
        [HttpPost]
        public async Task<IActionResult> Get_User_List([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = await _user.GetUser_List(obj["Admin_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Add_Update_User)]
        [HttpPost]
        public async Task<IActionResult> AddUpdate_User(UserAddModel model)
        {
            try
            {
                var returnVal = await _user.AddUpdate_User(model);
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Delete_User)]
        [HttpPost]
        public async Task<IActionResult> Delete_User([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                var returnVal = _user.Delete_User(obj["Admin_ID"].Value<int>(), obj["User_ID"].Value<int>());
                return Json(returnVal);
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok();
        }
    }
}
