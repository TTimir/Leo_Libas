using static Leo_Libas.Model.AccountModel;
using static Leo_Libas.Models.CommonModel;

namespace Leo_Libas.Core.Manager
{
    public interface IAccountManager
    {
        Task<LoginResponse> Validate_Login(string Username, string EmailID, string Password, bool RememberMe = false);
        Task<Account_Detail> Get_Account_Detail(int AdminID);
    }
}
