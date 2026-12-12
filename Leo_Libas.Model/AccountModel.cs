namespace Leo_Libas.Model
{
    public class AccountModel
    {
        public class LoginModel
        {
            public string? Username { get; set; }
            public string? EmailID { get; set; }
            public string Password { get; set; }
            public bool RememberMe { get; set; }
        }

        public class LoginResponse
        {
            public int Admin_ID { get; set; }
            public string UserName { get; set; }
        }
    }
}
