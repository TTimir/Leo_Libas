using Microsoft.Data.SqlClient;
using System.Data;
using System.Dynamic;
using System.Reflection;

namespace Leo_Libas.Core
{
    public static class Extensions
    {
        public static T MapToSingle<T>(this IDataReader dr)
        {
            if (dr != null && !dr.IsClosed && dr.FieldCount > 0)
            {
                Type type = typeof(T);
                var propDict = new Dictionary<string, PropertyInfo>();
                var props = type.GetProperties(BindingFlags.Public | BindingFlags.Instance);
                propDict = props.ToDictionary(p => p.Name, p => p);

                while (dr.Read())
                {
                    if (type.IsPrimitive || type.IsValueType || type == typeof(string))
                    {
                        var value = dr.GetValue(0);
                        T obj = value == DBNull.Value ? default(T) : (T)value;
                        return obj;
                    }
                    else if (type == typeof(object))
                    {
                        dynamic newObject = new ExpandoObject();
                        var obj = newObject as IDictionary<string, object>;
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            obj[dr.GetName(index)] = dr.GetValue(index);
                        }
                        return newObject;
                    }
                    else
                    {
                        T newObject = Activator.CreateInstance<T>();
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            if (propDict.ContainsKey(dr.GetName(index)))
                            {
                                var info = propDict[dr.GetName(index)];
                                if ((info != null && info.CanWrite))
                                {
                                    var val = dr.GetValue(index);
                                    if (val.GetType() == info.PropertyType)
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val, null);
                                    }
                                    else
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val.To(info.PropertyType), null);
                                    }
                                }
                            }
                        }
                        return newObject;
                    }
                }
            }
            return default(T);
        }

        public static async Task<T> MapToSingleAsync<T>(this SqlDataReader dr)
        {
            if (dr != null && !dr.IsClosed && dr.FieldCount > 0)
            {
                Type type = typeof(T);
                var propDict = new Dictionary<string, PropertyInfo>();
                var props = type.GetProperties(BindingFlags.Public | BindingFlags.Instance);
                propDict = props.ToDictionary(p => p.Name, p => p);

                while (await dr.ReadAsync())
                {
                    if (type.IsPrimitive || type.IsValueType || type == typeof(string))
                    {
                        var value = dr.GetValue(0);
                        T obj = value == DBNull.Value ? default(T) : (T)value;
                        return obj;
                    }
                    else if (type == typeof(object))
                    {
                        dynamic newObject = new ExpandoObject();
                        var obj = newObject as IDictionary<string, object>;
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            obj[dr.GetName(index)] = dr.GetValue(index);
                        }
                        return newObject;
                    }
                    else
                    {
                        T newObject = Activator.CreateInstance<T>();
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            if (propDict.ContainsKey(dr.GetName(index)))
                            {
                                var info = propDict[dr.GetName(index)];
                                if ((info != null && info.CanWrite))
                                {
                                    var val = dr.GetValue(index);
                                    if (val.GetType() == info.PropertyType)
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val, null);
                                    }
                                    else
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val.To(info.PropertyType), null);
                                    }
                                }
                            }
                        }
                        return newObject;
                    }
                }
            }
            return default(T);
        }

        public static List<T> MapToList<T>(this SqlDataReader dr)
        {
            List<T> list = new List<T>();

            if (dr != null && !dr.IsClosed && dr.FieldCount > 0)
            {
                Type type = typeof(T);
                var propDict = new Dictionary<string, PropertyInfo>();
                var props = type.GetProperties(BindingFlags.Public | BindingFlags.Instance);
                propDict = props.ToDictionary(p => p.Name, p => p);

                while (dr.Read())
                {
                    if (type.IsPrimitive || type.IsValueType || type == typeof(string))
                    {
                        var value = dr.GetValue(0);
                        T obj = value == DBNull.Value ? default(T) : (T)value;
                        list.Add(obj);
                    }
                    else if (type == typeof(object))
                    {
                        dynamic newObject = new ExpandoObject();
                        var obj = newObject as IDictionary<string, object>;
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            obj[dr.GetName(index)] = dr.GetValue(index);
                        }
                        list.Add(newObject);
                    }
                    else
                    {
                        T newObject = Activator.CreateInstance<T>();
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            if (propDict.ContainsKey(dr.GetName(index)))
                            {
                                var info = propDict[dr.GetName(index)];
                                if ((info != null && info.CanWrite))
                                {
                                    var val = dr.GetValue(index);
                                    if (val.GetType() == info.PropertyType)
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val, null);
                                    }
                                    else
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val.To(info.PropertyType), null);
                                    }
                                }
                            }
                        }
                        list.Add(newObject);
                    }
                }
            }

            return list;
        }

        public static async Task<List<T>> MapToListAsync<T>(this SqlDataReader dr)
        {
            List<T> list = new List<T>();

            if (dr != null && !dr.IsClosed && dr.FieldCount > 0)
            {
                Type type = typeof(T);
                var propDict = new Dictionary<string, PropertyInfo>();
                var props = type.GetProperties(BindingFlags.Public | BindingFlags.Instance);
                propDict = props.ToDictionary(p => p.Name, p => p);

                while (await dr.ReadAsync())
                {
                    if (type.IsPrimitive || type.IsValueType || type == typeof(string))
                    {
                        var value = dr.GetValue(0);
                        T obj = value == DBNull.Value ? default(T) : (T)value;
                        list.Add(obj);
                    }
                    else if (type == typeof(object))
                    {
                        dynamic newObject = new ExpandoObject();
                        var obj = newObject as IDictionary<string, object>;
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            obj[dr.GetName(index)] = dr.GetValue(index);
                        }
                        list.Add(newObject);
                    }
                    else
                    {
                        T newObject = Activator.CreateInstance<T>();
                        for (int index = 0; index < dr.FieldCount; index++)
                        {
                            if (propDict.ContainsKey(dr.GetName(index)))
                            {
                                var info = propDict[dr.GetName(index)];
                                if ((info != null && info.CanWrite))
                                {
                                    var val = dr.GetValue(index);
                                    if (val.GetType() == info.PropertyType)
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val, null);
                                    }
                                    else
                                    {
                                        info.SetValue(newObject, (val == DBNull.Value) ? null : val.To(info.PropertyType), null);
                                    }
                                }
                            }
                        }
                        list.Add(newObject);
                    }
                }
            }

            return list;
        }

        public static T? MapToTuple<T>(this SqlDataReader dr)
        {
            return dr.MapToSingle<T>();
        }

        public static async Task<T?> MapToTupleAsync<T>(this SqlDataReader dr)
        {
            return await dr.MapToSingleAsync<T>();
        }

        public static List<T?> MapToTupleList<T>(this SqlDataReader dr)
        {
            return dr.MapToList<T>();
        }

        public static async Task<List<T?>> MapToTupleListAsync<T>(this SqlDataReader dr)
        {
            return await dr.MapToListAsync<T>();
        }


        public static T To<T>(this object value)
        {
            return (T)Convert.ChangeType(value, typeof(T));
        }
        public static object? To(this object value, Type type)
        {
            var underlyingType = Nullable.GetUnderlyingType(type);
            if (underlyingType != null)
            {
                return value == null || value == DBNull.Value ? null : Convert.ChangeType(value, underlyingType);
            }
            return Convert.ChangeType(value, type);
        }
    }
}
