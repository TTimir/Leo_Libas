namespace Leo_Libas.Core.Manager
{
    public interface IDataManager
    {
        void ExecuteSP<TParam>(TParam input, bool hasResult = false, string? conn = null);
        Task ExecuteSPAsync<TParam>(TParam input, bool hasResult = false, string? conn = null);
        T ExecuteSPGetSingle<T, TParam>(TParam input, string? conn = null);
        Task<T> ExecuteSPGetSingleAsync<T, TParam>(TParam input, string? conn = null);
        List<T> ExecuteSPGetList<T, TParam>(TParam input, string? conn = null);
        Task<List<T>> ExecuteSPGetListAsync<T, TParam>(TParam input, string? conn = null);
        Tuple<T1, T2> ExecuteSPGetTuple<T1, T2, TParam>(TParam input, string? conn = null);
        Tuple<List<T1>, List<T2>> ExecuteSPGetTupleList<T1, T2, TParam>(TParam input, string? conn = null);
        Task<Tuple<List<T1>, List<T2>>> ExecuteSPGetTupleListAsync<T1, T2, TParam>(TParam input, string? conn = null);
    }
}
