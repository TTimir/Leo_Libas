namespace Leo_Libas.Models
{
    public class CommonModel
    {

        public class Account_Detail
        {
            public int Admin_ID { get; set; }
            public string UserName { get; set; }
            public string EmailID { get; set; }
            public bool IsActive { get; set; }
            public DateTime CreatedDate { get; set; }
        }
    }
}
