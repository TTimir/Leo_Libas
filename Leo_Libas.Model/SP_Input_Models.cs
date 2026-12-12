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
    }
}
