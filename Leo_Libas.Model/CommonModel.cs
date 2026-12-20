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

        public enum UploadType
        {
            Image_1 = 1,
            Document_2 = 2,
            Excel_3 = 3,
            Csv_4 = 4,
        }

        public class UpsertImageModel
        {
            public string FileName { get; set; }
            public UploadType UploadType { get; set; }
            public string Base64 { get; set; }
            public long FileSize { get; set; }
        }
    }
}
