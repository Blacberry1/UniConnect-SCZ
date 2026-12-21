from pathlib import Path
from contextlib import closing

import pyodbc
from dotenv import dotenv_values

config = dotenv_values(Path(__file__).resolve().parents[1] / ".env")

database = config["DB_NAME"]
username = config["DB_USER"]
password = config["DB_PASSWORD"]

if database != "university_c_db" or username != "university_c":
    raise ValueError("Configuracion inesperada de Universidad C")


def connect(database_name, user, pwd):
    connection_string = (
        f"DRIVER={{{config['DB_DRIVER']}}};"
        f"SERVER={config['DB_HOST']},{config['DB_PORT']};"
        f"DATABASE={database_name};"
        f"UID={user};"
        f"PWD={{{pwd.replace('}', '}}')}}};"
        "Encrypt=yes;"
        "TrustServerCertificate=yes;"
    )

    return pyodbc.connect(
        connection_string,
        autocommit=True,
        timeout=10
    )


with closing(connect("master", "sa", config["MSSQL_SA_PASSWORD"])) as connection:

    cursor = connection.cursor()

    if cursor.execute("SELECT DB_ID(?)", database).fetchone()[0] is None:
        cursor.execute("CREATE DATABASE [university_c_db]")
        print("Base de datos creada correctamente.")
    else:
        print("La base de datos ya existe.")

    if cursor.execute("SELECT SUSER_ID(?)", username).fetchone()[0] is None:
        safe_password = password.replace("'", "''")

        cursor.execute(
            f"CREATE LOGIN [university_c] "
            f"WITH PASSWORD = N'{safe_password}', "
            "CHECK_POLICY = ON, CHECK_EXPIRATION = OFF"
        )

        print("Usuario de SQL Server creado.")

    cursor.execute("USE [university_c_db]")

    if cursor.execute(
        "SELECT DATABASE_PRINCIPAL_ID(?)",
        username
    ).fetchone()[0] is None:

        cursor.execute(
            "CREATE USER [university_c] FOR LOGIN [university_c]"
        )

    for role in ["db_datareader", "db_datawriter", "db_ddladmin"]:

        cursor.execute(
            f"IF IS_ROLEMEMBER(N'{role}', N'university_c') = 0 "
            f"ALTER ROLE [{role}] ADD MEMBER [university_c]"
        )

    print("Permisos configurados correctamente.")


with closing(connect(database, username, password)) as connection:

    result = connection.cursor().execute(
        "SELECT DB_NAME(), SUSER_SNAME()"
    ).fetchone()

    print("Conexion exitosa.")
    print("Base de datos:", result[0])
    print("Usuario:", result[1])
