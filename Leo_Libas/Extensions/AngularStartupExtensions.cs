using System.Diagnostics;
using System.Net.Sockets;

namespace Leo_Libas.Extensions
{
    public static class AngularStartupExtensions
    {
        public static async Task StartAngularIfNeeded(this WebApplicationBuilder builder, int port)
        {
            if (await IsAngularRunning(port))
                return;

            Process.Start(new ProcessStartInfo
            {
                FileName = "cmd.exe",
                //Arguments = "/c npm start",
                Arguments = "/c start \"Angular\" cmd /k npm start",
                WorkingDirectory = Path.Combine(Directory.GetCurrentDirectory(), "AdminApp"),
                UseShellExecute = true
            });

            for (int i = 0; i < 90; i++)
            {
                if (await IsAngularRunning(port))
                    return;

                await Task.Delay(1000);
            }

            throw new Exception("Angular failed to start.");
        }

        private static async Task<bool> IsAngularRunning(int port)
        {
            try
            {
                using var client = new TcpClient();
                await client.ConnectAsync("localhost", port);
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}
