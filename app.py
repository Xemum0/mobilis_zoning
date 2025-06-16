from supabase import create_client, Client

url = "https://geocluaeedztfvcioywx.supabase.co"
key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvZWNsdWFlZWR6dGZ2Y2lveXd4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0MzEyNjk5OSwiZXhwIjoyMDU4NzAyOTk5fQ.w0WJ1jvQXk9CzPkpd73XV14BqBr7JgBsxcCW9K0UcmY"  # service role key
supabase: Client = create_client(url, key)

# Get list of tables using the `pg_meta` schema
response = supabase.table("pg_tables").select("*").execute()

for table in response.data:
    print(table['tablename'])