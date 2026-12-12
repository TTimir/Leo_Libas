using Leo_Libas.Model;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;
using System.Data;
using System.Reflection;

namespace Leo_Libas.Core.Manager
{
    public class DataManager : IDataManager
    {
        private readonly IConfiguration _config;

        public DataManager(IConfiguration configuration)
        {
            _config = configuration;
        }

        public void ExecuteSP<TParam>(TParam input, bool hasResult = false, string? conn = null)
        {
            SqlDataReader reader;
            reader = ExecuteProcedure(input, hasResult, conn);
            if (reader != null)
            {
                reader.Close();
            }
        }

        public async Task ExecuteSPAsync<TParam>(TParam input, bool hasResult = false, string? conn = null)
        {
            SqlDataReader reader;
            reader = ExecuteProcedure(input, hasResult, conn);
            if (reader != null)
            {
                reader.Close();
            }
        }

        public T ExecuteSPGetSingle<T, TParam>(TParam input, string? conn = null)
        {
            T obj = default(T);
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                obj = reader.MapToSingle<T>();
            }
            return obj;
        }

        public async Task<T> ExecuteSPGetSingleAsync<T, TParam>(TParam input, string? conn = null)
        {
            T obj = default(T);
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                obj = await reader.MapToSingleAsync<T>();
            }
            return obj;
        }

        public List<T> ExecuteSPGetList<T, TParam>(TParam input, string? conn = null)
        {
            List<T> list = new List<T>();
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                list = reader.MapToList<T>();
            }
            return list;
        }

        public async Task<List<T>> ExecuteSPGetListAsync<T, TParam>(TParam input, string? conn = null)
        {
            List<T> list = new List<T>();
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                list = await reader.MapToListAsync<T>();
            }
            return list;
        }

        public Tuple<T1, T2> ExecuteSPGetTuple<T1, T2, TParam>(TParam input, string? conn = null)
        {
            T1 obj1 = default(T1);
            T2 obj2 = default(T2);
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                obj1 = reader.MapToTuple<T1>();
                if (reader.NextResult())
                {
                    obj2 = reader.MapToTuple<T2>();
                }
            }
            Tuple<T1, T2> tuple = new Tuple<T1, T2>(obj1, obj2);
            return tuple;
        }

        public async Task<Tuple<T1, T2>> ExecuteSPGetTupleAsync<T1, T2, TParam>(TParam input, string? conn = null)
        {
            T1 obj1 = default(T1);
            T2 obj2 = default(T2);
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                obj1 = await reader.MapToTupleAsync<T1>();
                if (await reader.NextResultAsync())
                {
                    obj2 = await reader.MapToTupleAsync<T2>();
                }
            }
            Tuple<T1, T2> tuple = new Tuple<T1, T2>(obj1, obj2);
            return tuple;
        }

        public Tuple<List<T1>, List<T2>> ExecuteSPGetTupleList<T1, T2, TParam>(TParam input, string? conn = null)
        {
            List<T1> obj1 = default(List<T1>);
            List<T2> obj2 = default(List<T2>);
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                obj1 = reader.MapToTupleList<T1>();
                if (reader.NextResult())
                {
                    obj2 = reader.MapToTupleList<T2>();
                }
            }
            Tuple<List<T1>, List<T2>> tuple = new Tuple<List<T1>, List<T2>>(obj1, obj2);
            return tuple;
        }

        public async Task<Tuple<List<T1>, List<T2>>> ExecuteSPGetTupleListAsync<T1, T2, TParam>(TParam input, string? conn = null)
        {
            List<T1> obj1 = default(List<T1>);
            List<T2> obj2 = default(List<T2>);
            using var reader = ExecuteProcedure(input, true, conn);
            if (reader != null)
            {
                obj1 = await reader.MapToTupleListAsync<T1>();
                if (await reader.NextResultAsync())
                {
                    obj2 = await reader.MapToTupleListAsync<T2>();
                }
            }
            Tuple<List<T1>, List<T2>> tuple = new Tuple<List<T1>, List<T2>>(obj1, obj2);
            return tuple;
        }

        private SqlDataReader ExecuteProcedure<TParam>(TParam input, bool hasResult = true, string? conn = null)
        {
            if (input != null)
            {
                string spName = string.Empty;
                try
                {
                    List<SqlParameter> sqlParameters = new List<SqlParameter>();
                    List<SqlParameter> outParameter = new List<SqlParameter>();
                    Dictionary<string, PropertyInfo> dictionary = new Dictionary<string, PropertyInfo>();
                    Type inType = typeof(TParam);
                    if (inType == typeof(string))
                    {
                        spName = input.ToString();
                    }
                    else
                    {
                        SqlProcedureAttribute attribute = inType.GetCustomAttribute<SqlProcedureAttribute>();
                        if (attribute != null)
                        {
                            spName = attribute.Name;
                            PrepareParameter(inType, input, ref dictionary, ref sqlParameters, outParameter);
                        }
                        SqlDataReader sqlDataReader = null;
                        conn ??= _config.GetConnectionString("dbcs");
                        if (hasResult)
                        {
                            sqlDataReader = ExecuteReader(conn, CommandType.StoredProcedure, spName, false, sqlParameters.ToArray());
                        }
                        else
                        {
                            ExecuteNonQuery(conn, CommandType.StoredProcedure, spName, false, sqlParameters.ToArray());
                        }
                        foreach (SqlParameter sqlParameter in outParameter)
                        {
                            if (dictionary.ContainsKey(sqlParameter.ParameterName.Trim('@')))
                            {
                                PropertyInfo propInfo = dictionary[sqlParameter.ParameterName.Trim('@')];
                                propInfo.SetValue(input, sqlParameter.Value == DBNull.Value ? null : sqlParameter.Value);
                            }
                        }
                        return sqlDataReader;
                    }
                }
                catch (Exception ex)
                {
                    throw;
                }
            }
            return null;
        }

        private SqlDataReader ExecuteReader(string? conn, CommandType commandType, string commandText, bool isLongRunning, params SqlParameter[] sqlParameters)
        {
            SqlConnection connection = new SqlConnection(conn);
            try
            {
                connection.Open();
                SqlCommand command = new SqlCommand(commandText, connection);
                if (isLongRunning)
                {
                    command.CommandTimeout = 1200;
                }
                else
                {
                    command.CommandTimeout = 220;
                }
                command.CommandType = commandType;
                if (sqlParameters != null && sqlParameters.Length > 0)
                {
                    command.Parameters.AddRange(sqlParameters);
                }
                return command.ExecuteReader(CommandBehavior.CloseConnection);
            }
            catch (Exception ex)
            {
                if (connection != null && connection.State != ConnectionState.Closed)
                {
                    connection.Close();
                }
                throw;
            }
        }

        private async Task<SqlDataReader> ExecuteReaderAsync(string? conn, CommandType commandType, string commandText, bool isLongRunning, SqlParameter[] sqlParameters)
        {
            SqlConnection connection = new SqlConnection(conn);
            try
            {
                await connection.OpenAsync();
                SqlCommand command = new SqlCommand(commandText, connection);
                if (isLongRunning)
                {
                    command.CommandTimeout = 1200;
                }
                else
                {
                    command.CommandTimeout = 220;
                }
                command.CommandType = commandType;
                if (sqlParameters != null && sqlParameters.Length > 0)
                {
                    command.Parameters.AddRange(sqlParameters);
                }
                return await command.ExecuteReaderAsync(CommandBehavior.CloseConnection);
            }
            catch (Exception ex)
            {
                if (connection != null && connection.State != ConnectionState.Closed)
                {
                    connection.CloseAsync();
                }
                throw;
            }
        }

        private void ExecuteNonQuery(string? conn, CommandType commandType, string commandText, bool isLongRunning, SqlParameter[] sqlParameters)
        {
            using (SqlConnection connection = new SqlConnection(conn))
            {
                try
                {
                    connection.Open();
                    using (SqlCommand command = new SqlCommand(commandText, connection))
                    {
                        if (isLongRunning)
                        {
                            command.CommandTimeout = 1200;
                        }
                        else
                        {
                            command.CommandTimeout = 220;
                        }
                        command.CommandType = commandType;
                        if (sqlParameters != null && sqlParameters.Length > 0)
                        {
                            command.Parameters.AddRange(sqlParameters);
                        }
                        command.ExecuteNonQuery();
                    }
                    connection.Close();
                }
                catch (Exception ex)
                {
                    if (connection != null && connection.State != ConnectionState.Closed)
                    {
                        connection.Close();
                    }
                    throw;
                }
            }
        }


        private void PrepareParameter<TParam>(Type inType, TParam input, ref Dictionary<string, PropertyInfo> dictionary, ref List<SqlParameter> sqlParameters, List<SqlParameter> outParameter)
        {
            PropertyInfo[] propInfos = inType.GetProperties();
            foreach (PropertyInfo propInfo in propInfos)
            {
                SqlParameterAttribute attr = propInfo.GetCustomAttribute<SqlParameterAttribute>() as SqlParameterAttribute;
                if (attr.Name != null || !attr.NotBound || !string.IsNullOrEmpty(attr.Name))
                {
                    SqlParameter sqlParameter = new SqlParameter();
                    sqlParameter.ParameterName = "@" + attr.Name;
                    var Value = propInfo.GetValue(input);
                    if (Value == null)
                    {
                        sqlParameter.Value = DBNull.Value;
                    }
                    else
                    {
                        sqlParameter.Value = Value;
                    }
                    if (attr.IsOutput)
                    {
                        dictionary.Add(attr.Name, propInfo);
                        sqlParameter.Direction = ParameterDirection.InputOutput;
                        if (propInfo.PropertyType == typeof(string))
                        {
                            sqlParameter.Size = attr.Size;
                        }
                        outParameter.Add(sqlParameter);
                    }
                    sqlParameters.Add(sqlParameter);
                }
            }
        }

    }
}
