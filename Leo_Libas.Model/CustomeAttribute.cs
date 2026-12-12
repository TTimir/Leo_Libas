namespace Leo_Libas.Model
{
    public sealed class SqlProcedureAttribute : Attribute
    {
        public string Name { get; set; }
    }

    public sealed class SqlParameterAttribute : Attribute
    {
        public string Name { get; set; }
        public int Size { get; set; }
        public bool NotBound { get; set; }
        public bool IsOutput { get; set; }
    }
}
