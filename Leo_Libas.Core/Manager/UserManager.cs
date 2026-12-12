using Leo_Libas.Core.Manager;
using Leo_Libas.Model;
using static Leo_Libas.Model.SP_Input_Models;

namespace Leo_Libas.Core.Repository
{
    public class UserManager : IUserManager
    {
        private readonly IDataManager _dataManager;

        public UserManager(IDataManager dataManager)
        {
            _dataManager = dataManager;
        }

        public Task<List<UserModel>> GetUser_List(int Admin_ID)
        {
            try
            {
                SP_Get_User_List sp = new SP_Get_User_List
                {
                    Admin_ID = Admin_ID
                };
                var result = _dataManager.ExecuteSPGetListAsync<UserModel, SP_Get_User_List>(sp);
                return result;
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        public async Task<int> AddUpdate_User(UserAddModel model)
        {
            int ReturnValue = 0;
            try
            {
                SP_Add_Update_User sp = new SP_Add_Update_User
                {
                    Admin_ID = model.Admin_ID,
                    User_ID = model.User_ID,
                    UserName = model.UserName,
                    FullName = model.FullName,
                    Email = model.Email,
                    PhoneNo = model.PhoneNo
                };
                await _dataManager.ExecuteSPGetSingleAsync<UserAddModel, SP_Add_Update_User>(sp);
                ReturnValue = sp.User_ID;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                throw;
            }
        }

        public int Delete_User(int Admin_ID, int User_ID)
        {
            int ReturnValue = 0;
            try
            {
                SP_Delete_User sp = new SP_Delete_User
                {
                    Admin_ID = Admin_ID,
                    User_ID = User_ID
                };
                _dataManager.ExecuteSPGetSingleAsync<UserAddModel, SP_Delete_User>(sp);
                ReturnValue = sp.ReturnValue;
                return ReturnValue;
            }
            catch (Exception ex)
            {
                throw;
            }
        }
    }
}
