using Leo_Libas.Model;

namespace Leo_Libas.Core.Repository
{
    public interface IUserManager
    {
        Task<List<UserModel>> GetUser_List(int Admin_ID);
        Task<int> AddUpdate_User(UserAddModel model);
        int Delete_User(int UserID, int AdminID);
    }
}
