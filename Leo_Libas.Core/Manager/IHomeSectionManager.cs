using Leo_Libas.Model;

namespace Leo_Libas.Core.Manager
{
    public interface IHomeSectionManager
    {
        Task<List<HomeSectionModel>> Get_Home_Section_List(int Admin_ID);
        Task<int> AddUpdate_Home_Section(HomeSectionAddModel model);
        int Delete_Home_Section(int Admin_ID, int Section_ID);
        Task<List<HomeSectionProductModel>> Get_Home_Section_Product_List(int Admin_ID);
        Task<int> AddUpdate_Home_Section_Product(HomeSectionProductAddModel model);
        int Delete_Home_Section_Product(int Admin_ID, int ID);
    }
}
