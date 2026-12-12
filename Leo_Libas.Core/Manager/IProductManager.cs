using Leo_Libas.Model;

namespace Leo_Libas.Core.Manager
{
    public interface IProductManager
    {
        Task<List<SareeModel>> GetSaree_List(int Admin_ID);
        Task<int> AddUpdate_Saree(SareeAddModel model);
        int Delete_Saree(int Admin_ID, int Product_ID);
    }
}
