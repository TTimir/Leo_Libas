namespace Leo_Libas.Model
{
    public class CategoryModel
    {
        public int Category_ID { get; set; }
        public int ParentCategory_ID { get; set; }
        public int Admin_ID { get; set; }
        public string Category_Name { get; set; }
        public string Description { get; set; }
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; }
        public bool IsDraft { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class CategoryAddModel
    {
        public int Admin_ID { get; set; }
        public int Category_ID { get; set; }
        public int ParentCategory_ID { get; set; }
        public string Category_Name { get; set; }
        public string Description { get; set; }
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; }
        public bool IsDraft { get; set; }
    }
}
