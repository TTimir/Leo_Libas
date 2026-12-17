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

        public enum InvalidErrorCode
        {
            NoFileUploaded_1000 = -1000,
            FileSizeExceeded_1001 = -1001,
            InvalidFileExtension_1002 = -1002
        }
    }
}
