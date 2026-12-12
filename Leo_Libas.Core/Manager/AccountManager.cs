using static Leo_Libas.Model.AccountModel;
using static Leo_Libas.Model.SP_Input_Models;
using static Leo_Libas.Models.CommonModel;

namespace Leo_Libas.Core.Manager
{
    public class AccountManager : IAccountManager
    {
        private readonly IDataManager _dataManager;
        public AccountManager(IDataManager dataManager)
        {
            _dataManager = dataManager;
        }

        public async Task<LoginResponse> Validate_Login(string Username, string EmailID, string Password, bool RememberMe = false)
        {
            LoginResponse result = new LoginResponse();
            try
            {
                SP_Validate_Login sp = new SP_Validate_Login
                {
                    UserName = Username,
                    EmailID = EmailID,
                    Password = Password
                };
                result = await _dataManager.ExecuteSPGetSingleAsync<LoginResponse, SP_Validate_Login>(sp);
                return result;
            }
            catch (Exception ex)
            {

            }

            return null;
        }

        public Task<Account_Detail> Get_Account_Detail(int AdminID)
        {
            try
            {
                SP_Get_Account_Detail sp = new SP_Get_Account_Detail
                {
                    Admin_ID = AdminID
                };
                var result = _dataManager.ExecuteSPGetSingleAsync<Account_Detail, SP_Get_Account_Detail>(sp);
                return result;
            }
            catch (Exception ex)
            {
                throw;
            }
        }
    }
}
