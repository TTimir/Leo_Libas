using Leo_Libas.Core;

namespace Leo_Libas.Model
{
    public class SP_Input_Models
    {
        [SqlProcedure(Name = SpName.Validate_Login)]
        public class SP_Validate_Login
        {
            [SqlParameter(Name = "inUserName")]
            public string UserName { get; set; }
            [SqlParameter(Name = "inEmailID")]
            public string EmailID { get; set; }
            [SqlParameter(Name = "inPassword")]
            public string Password { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_Account_Detail)]
        public class SP_Get_Account_Detail
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_User_List)]
        public class SP_Get_User_List
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Add_Update_User)]
        public class SP_Add_Update_User
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inUserId", IsOutput = true)]
            public int User_ID { get; set; }
            [SqlParameter(Name = "inUserName")]
            public string UserName { get; set; }
            [SqlParameter(Name = "inFullName")]
            public string FullName { get; set; }
            [SqlParameter(Name = "inEmail")]
            public string Email { get; set; }
            [SqlParameter(Name = "inPhoneNo")]
            public string PhoneNo { get; set; }
        }

        [SqlProcedure(Name = SpName.Delete_User)]
        public class SP_Delete_User
        {
            [SqlParameter(Name = "inReturnValue", IsOutput = true)]
            public int ReturnValue { get; set; }
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inUserId")]
            public int User_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_Saree_List)]
        public class SP_Get_Saree_List
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Add_Update_Saree)]
        public class SP_Add_Update_Saree
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inProductId", IsOutput = true)]
            public int Product_ID { get; set; }
            [SqlParameter(Name = "stProductName")]
            public string ProductName { get; set; }
            [SqlParameter(Name = "stSlugName")]
            public string SlugName { get; set; }
            [SqlParameter(Name = "stProductCode")]
            public string Product_Code { get; set; }
            [SqlParameter(Name = "stShortDescription")]
            public string Short_Description { get; set; }
            [SqlParameter(Name = "stDescription")]
            public string Description { get; set; }
            [SqlParameter(Name = "inPrice")]
            public decimal Price { get; set; }
            [SqlParameter(Name = "stDisplayPrice")]
            public string DisplayPrice { get; set; }
            [SqlParameter(Name = "inStatus")]
            public int Status { get; set; }
            [SqlParameter(Name = "stProductDetails")]
            public string ProductDetailsJson { get; set; }
            [SqlParameter(Name = "stCategoryIdsJson")]
            public string CategoryIdsJson { get; set; }
            [SqlParameter(Name = "stImagesJson")]
            public string ImagesJson { get; set; }
        }

        [SqlProcedure(Name = SpName.Delete_Saree)]
        public class SP_Delete_Saree
        {
            [SqlParameter(Name = "inReturnValue", IsOutput = true)]
            public int ReturnValue { get; set; }
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inProductId")]
            public int Product_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_Category_List)]
        public class SP_Get_Category_List
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Add_Update_Category)]
        public class SP_Add_Update_Category
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inCategoryId", IsOutput = true)]
            public int Category_ID { get; set; }
            [SqlParameter(Name = "inParentCategoryId")]
            public int ParentCategory_ID { get; set; }
            [SqlParameter(Name = "stCategoryName")]
            public string Category_Name { get; set; }
            [SqlParameter(Name = "stDescription")]
            public string Description { get; set; }
            [SqlParameter(Name = "inDisplayOrder")]
            public int DisplayOrder { get; set; }
            [SqlParameter(Name = "inIsActive")]
            public bool IsActive { get; set; }
            [SqlParameter(Name = "inIsDraft")]
            public bool IsDraft { get; set; }
        }

        [SqlProcedure(Name = SpName.Delete_Category)]
        public class SP_Delete_Category
        {
            [SqlParameter(Name = "inReturnValue", IsOutput = true)]
            public int ReturnValue { get; set; }
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inCategoryId")]
            public int Category_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_Home_Section_List)]
        public class SP_Get_Home_Section_List
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Add_Update_Home_Section)]
        public class SP_Add_Update_Home_Section
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inSectionId", IsOutput = true)]
            public int Section_ID { get; set; }
            [SqlParameter(Name = "stSectionName")]
            public string SectionName { get; set; }
            [SqlParameter(Name = "stSectionKey")]
            public string SectionKey { get; set; }
            [SqlParameter(Name = "stDescription")]
            public string Description { get; set; }
            [SqlParameter(Name = "inDisplayOrder")]
            public int DisplayOrder { get; set; }
            [SqlParameter(Name = "inProductLimit")]
            public int ProductLimit { get; set; }
            [SqlParameter(Name = "inIsActive")]
            public bool IsActive { get; set; }
            [SqlParameter(Name = "inIsDraft")]
            public bool IsDraft { get; set; }
        }

        [SqlProcedure(Name = SpName.Delete_Home_Section)]
        public class SP_Delete_Home_Section
        {
            [SqlParameter(Name = "inReturnValue", IsOutput = true)]
            public int ReturnValue { get; set; }
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inSectionId")]
            public int Section_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_Home_Section_Product_List)]
        public class SP_Get_Home_Section_Product_List
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Add_Update_Home_Section_Product)]
        public class SP_Add_Update_Home_Section_Product
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inID", IsOutput = true)]
            public int ID { get; set; }
            [SqlParameter(Name = "inSectionId")]
            public int Section_ID { get; set; }
            [SqlParameter(Name = "inProductId")]
            public int Product_ID { get; set; }
            [SqlParameter(Name = "inDisplayOrder")]
            public int DisplayOrder { get; set; }
            [SqlParameter(Name = "inIsActive")]
            public bool IsActive { get; set; }
        }

        [SqlProcedure(Name = SpName.Delete_Home_Section_Product)]
        public class SP_Delete_Home_Section_Product
        {
            [SqlParameter(Name = "inReturnValue", IsOutput = true)]
            public int ReturnValue { get; set; }
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inID")]
            public int ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Get_Website_Setting_List)]
        public class SP_Get_Website_Setting_List
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
        }

        [SqlProcedure(Name = SpName.Add_Update_Website_Setting)]
        public class SP_Add_Update_Website_Setting
        {
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inSettingId", IsOutput = true)]
            public int Setting_ID { get; set; }
            [SqlParameter(Name = "stSettingKey")]
            public string SettingKey { get; set; }
            [SqlParameter(Name = "stSettingValue")]
            public string SettingValue { get; set; }
            [SqlParameter(Name = "stDesktopImageUrl")]
            public string DesktopImageUrl { get; set; }
            [SqlParameter(Name = "stMobileImageUrl")]
            public string MobileImageUrl { get; set; }
            [SqlParameter(Name = "inIsActive")]
            public bool IsActive { get; set; }
        }

        [SqlProcedure(Name = SpName.Delete_Website_Setting)]
        public class SP_Delete_Website_Setting
        {
            [SqlParameter(Name = "inReturnValue", IsOutput = true)]
            public int ReturnValue { get; set; }
            [SqlParameter(Name = "inAdminID")]
            public int Admin_ID { get; set; }
            [SqlParameter(Name = "inSettingId")]
            public int Setting_ID { get; set; }
        }

    }
}
