namespace Leo_Libas.Model
{
    public class WebsiteSettingModel
    {
        public int Setting_ID { get; set; }
        public int Admin_ID { get; set; }
        public string SettingKey { get; set; }
        public string SettingValue { get; set; }
        public string DesktopImageUrl { get; set; }
        public string MobileImageUrl { get; set; }
        public bool IsActive { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class WebsiteSettingAddModel
    {
        public int Admin_ID { get; set; }
        public int Setting_ID { get; set; }
        public string SettingKey { get; set; }
        public string SettingValue { get; set; }
        public bool IsActive { get; set; }
        public string DesktopImageUrl { get; set; }
        public string MobileImageUrl { get; set; }
        public string DesktopImageBase64 { get; set; }
        public string DesktopImageFileName { get; set; }
        public long DesktopImageFileSize { get; set; }
        public string MobileImageBase64 { get; set; }
        public string MobileImageFileName { get; set; }
        public long MobileImageFileSize { get; set; }
    }
}
