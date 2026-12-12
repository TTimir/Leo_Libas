using Leo_Libas.Model.Models;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace Leo_Libas.Extensions
{
    public class JsonModelBinderProviders : IModelBinderProvider
    {
        public IModelBinder? GetBinder(ModelBinderProviderContext context)
        {
            if (context.Metadata.ModelType == typeof(object))
            {
                return new JObjectModelBinder();
            }
            return null;
        }
    }
}
