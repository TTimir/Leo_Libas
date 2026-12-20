using static Leo_Libas.Models.CommonModel;

namespace Leo_Libas.Model
{
    public class SareeModel
    {
        public int Product_ID { get; set; }
        public string Product_Name { get; set; }
        public string Product_Code { get; set; }
        public decimal Price { get; set; }
        public string Slug_Name { get; set; }
        public string Short_Description { get; set; }
        public string Description { get; set; }
        public string DisplayPrice { get; set; }
        public int Status { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public string ProductDetails { get; set; }
        public string Category_IDs { get; set; }
        public string Category_Names { get; set; }
        public string Images { get; set; }
    }

    public class SareeAddModel
    {
        public int Admin_ID { get; set; }
        public int Product_ID { get; set; }
        public string ProductName { get; set; }
        public string Product_Code { get; set; }
        public string Short_Description { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public string DisplayPrice { get; set; }
        public int Status { get; set; }
        public string ProductDetails { get; set; }
        public string? ImagesJson { get; set; }
        public List<UpsertImageModel> Images { get; set; } = new List<UpsertImageModel>();
        public List<int> Category_IDs { get; set; } = new List<int>();
    }

}
