using Microsoft.AspNetCore.Mvc.ModelBinding;
using Newtonsoft.Json.Linq;
using System.Text;

namespace Leo_Libas.Model.Models
{
    public class JObjectModelBinder : IModelBinder
    {
        public async Task BindModelAsync(ModelBindingContext bindingContext)
        {
            if (bindingContext == null)
            {
                throw new ArgumentNullException(nameof(bindingContext));
            }

            var request = bindingContext.HttpContext.Request;

            // Allow the request body to be read multiple times
            request.EnableBuffering();

            using var reader = new StreamReader(
                request.Body,
                Encoding.UTF8,
                detectEncodingFromByteOrderMarks: false,
                leaveOpen: true
            );

            var body = await reader.ReadToEndAsync();

            // Reset the stream position
            request.Body.Position = 0;

            if (string.IsNullOrWhiteSpace(body))
            {
                bindingContext.Result = ModelBindingResult.Success(null);
                return;
            }

            var jObject = JObject.Parse(body);
            bindingContext.Result = ModelBindingResult.Success(jObject);
        }
    }
}
