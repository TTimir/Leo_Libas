namespace Leo_Libas.Core.Services
{
    public interface IAppLogger
    {
        void LogInfo(string message);
        void LogError(string message);
        void LogException(Exception ex, string? message = null);
    }
}
