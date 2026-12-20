using Leo_Libas.Core.Manager;
using Leo_Libas.Core.Repository;
using Leo_Libas.Core.Services;
using Microsoft.AspNetCore.Authentication.Cookies;

namespace Leo_Libas.Extensions
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddPresentation(this IServiceCollection services, IConfiguration configuration)
        {
            // Add MVC and Controllers
            services.AddControllersWithViews();

            services.AddMvc(setupAction =>
            {
                setupAction.EnableEndpointRouting = false;
                setupAction.ModelBinderProviders.Insert(0, new JsonModelBinderProviders());
            }).AddJsonOptions(options =>
            {
                options.JsonSerializerOptions.PropertyNamingPolicy = null;
                options.JsonSerializerOptions.Converters.Add(new UtcDateTimeConverter());
            });

            AddAuthorization(services);
            services.AddAuthorization();

            return services;
        }

        private static void AddAuthorization(IServiceCollection services)
        {
            services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(options =>
            {
                options.LoginPath = string.Empty;
                options.Events = new CookieAuthenticationEvents
                {
                    OnRedirectToLogin = context =>
                    {
                        context.Response.Clear();
                        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                        return Task.FromResult(0);
                    }
                };
            });

            services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();
        }

        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            AddCoreManagers(services);
            AddBusinessManagers(services);

            // Add additional infrastructure services here (e.g., Database, HttpClient, etc.)
            // Example:
            // services.AddDbContext<AppDbContext>(options =>
            //     options.UseSqlServer(configuration.GetConnectionString("dbcs")));

            return services;
        }

        private static void AddCoreManagers(IServiceCollection services)
        {
            services.AddSingleton<IDataManager, DataManager>();
            services.AddSingleton<ICommon, Common>();
            services.AddSingleton<IHelperService, HelperService>();
            services.AddSingleton<IAppLogger, AppLogger>();
        }

        private static void AddBusinessManagers(IServiceCollection services)
        {
            services.AddSingleton<IAccountManager, AccountManager>();
            services.AddSingleton<IUserManager, UserManager>();
            services.AddSingleton<IProductManager, ProductManager>();
            services.AddSingleton<ICategoryManager, CategoryManager>();
            services.AddSingleton<IHomeSectionManager, HomeSectionManager>();
            services.AddSingleton<IWebsiteSettingManager, WebsiteSettingManager>();
        }
    }
}
