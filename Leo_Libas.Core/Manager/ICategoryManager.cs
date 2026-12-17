using Leo_Libas.Model;

namespace Leo_Libas.Core.Manager
{
    public interface ICategoryManager
    {
        Task<List<CategoryModel>> Get_Category_List(int Admin_ID);
        Task<int> AddUpdate_Category(CategoryAddModel model);
        int Delete_Category(int Admin_ID, int Category_ID);
    }
}
