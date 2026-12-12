using Leo_Libas.Core;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Leo_Libas.Controllers
{
    public class BaseController : Controller
    {
        protected int AdminID
        {
            get
            {
                return User.FindFirstValue(ClaimTypes.NameIdentifier).To<int>();
            }
        }
    }
}
