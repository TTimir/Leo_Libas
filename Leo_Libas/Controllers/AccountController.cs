using Leo_Libas.Controllers;
using Leo_Libas.Core;
using Leo_Libas.Core.Manager;
using Leo_Libas.Core.Services;
using Leo_Libas.Model.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Security.Claims;
using static Leo_Libas.Model.AccountModel;
using static Leo_Libas.Models.CommonModel;

namespace CRM_Panel.Controllers
{
    [ApiController]
    [Route("api")]
    [Authorize]
    public class AccountController : BaseController
    {
        private readonly ICommon _common;
        private readonly IAccountManager _accountManager;

        public AccountController(ICommon common, IAccountManager accountManager)
        {
            _common = common;
            _accountManager = accountManager;
        }

        [AllowAnonymous]
        [HttpPost("doLogin")]
        public async Task<IActionResult> Login([FromBody] LoginModel model)
        {
            string username = model.Username;
            string password = model.Password;
            string emailID = username != null ? username : null;
            bool rememberMe = model.RememberMe;

            if (string.IsNullOrEmpty(username) || string.IsNullOrEmpty(password))
            {
                return BadRequest(new { error = "Username and password are required" });
            }

            var result = await _accountManager.Validate_Login(username, emailID, password, rememberMe);

            if (result != null)
            {
                ClaimsIdentity identity = new ClaimsIdentity(CookieAuthenticationDefaults.AuthenticationScheme);
                identity.AddClaim(new Claim(ClaimTypes.NameIdentifier, result.Admin_ID.ToString()));
                identity.AddClaim(new Claim(ClaimTypes.Name, result.UserName));

                ClaimsPrincipal principal = new ClaimsPrincipal(identity);
                await HttpContext.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, principal, new AuthenticationProperties { IsPersistent = true });

                return Json(result);
            }

            return Unauthorized();
        }

        [AllowAnonymous]
        [HttpPost("doLogout")]
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return Ok(true);
        }

        [Route(ActionName.Authrize_Route)]
        [HttpPost]
        public async Task<IActionResult> Authrize_Route([ModelBinder(BinderType = typeof(JObjectModelBinder))] JObject obj)
        {
            try
            {
                Account_Detail account_Detail = await _accountManager.Get_Account_Detail(AdminID);
                string route = obj["route"]?.ToString();
                bool is_Authorized = false;

                switch (route)
                {
                    case "dashboard":
                        is_Authorized = true;
                        break;
                    case "email/inbox":
                        is_Authorized = true;
                        break;
                    case "email/read":
                        is_Authorized = true;
                        break;
                    case "email/compose":
                        is_Authorized = true;
                        break;
                    case "users":
                        is_Authorized = true;
                        break;
                    case "sarees":
                        is_Authorized = true;
                        break;
                    case "categories":
                        is_Authorized = true;
                        break;
                    case "home-sections":
                        is_Authorized = true;
                        break;
                    case "home-section-products":
                        is_Authorized = true;
                        break;
                    case "website-settings":
                        is_Authorized = true;
                        break;
                    default:
                        is_Authorized = false;
                        break;
                }

                if (!is_Authorized)
                {
                    return Unauthorized();
                }

                return Json(route);
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok();
        }

        [Route(ActionName.Get_Account_Detail)]
        [HttpPost]
        public async Task<IActionResult> Get_Account_Detail()
        {
            try
            {
                //var isAuthenticated = User.Identity?.IsAuthenticated;
                //var claims = User.Claims.ToList();
                //if (AdminID == 0)
                //{
                //    return Unauthorized();
                //}

                Account_Detail account_Detail = await _accountManager.Get_Account_Detail(AdminID);
                return Json(account_Detail);
            }
            catch (Exception ex)
            {
                throw;
            }
            return Ok();
        }
    }
}
