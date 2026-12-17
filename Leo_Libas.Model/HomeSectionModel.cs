namespace Leo_Libas.Model
{
    public class HomeSectionModel
    {
        public int Section_ID { get; set; }
        public int Admin_ID { get; set; }
        public string SectionName { get; set; }
        public string SectionKey { get; set; }
        public string Description { get; set; }
        public int DisplayOrder { get; set; }
        public int ProductLimit { get; set; }
        public bool IsActive { get; set; }
        public bool IsDraft { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class HomeSectionAddModel
    {
        public int Admin_ID { get; set; }
        public int Section_ID { get; set; }
        public string SectionName { get; set; }
        public string? SectionKey { get; set; }
        public string? Description { get; set; }
        public int DisplayOrder { get; set; }
        public int ProductLimit { get; set; }
        public bool IsActive { get; set; }
        public bool IsDraft { get; set; }
    }

    public class HomeSectionProductModel
    {
        public int ID { get; set; }
        public int Section_ID { get; set; }
        public int Product_ID { get; set; }
        public int DisplayOrder { get; set; }
        public int Admin_ID { get; set; }
        public string SectionName { get; set; }
        public string SectionKey { get; set; }
        public string Product_Name { get; set; }
        public string Product_Code { get; set; }
        public string Slug_Name { get; set; }
        public string Category_Names { get; set; }
        public string Category_IDs { get; set; }
        public bool Is_Active { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class HomeSectionProductAddModel
    {
        public int Admin_ID { get; set; }
        public int ID { get; set; }
        public int Section_ID { get; set; }
        public int Product_ID { get; set; }
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; }
    }
}
