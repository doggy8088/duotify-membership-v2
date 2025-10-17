-- Migration 001: Create users table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id INT IDENTITY(1,1) PRIMARY KEY,
        national_id NVARCHAR(10) NOT NULL UNIQUE,
        name NVARCHAR(100) NOT NULL,
        email NVARCHAR(255) NOT NULL,
        password_hash NVARCHAR(255) NOT NULL,
        is_verified BIT NOT NULL DEFAULT 0,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_national_id ON users(national_id);
    CREATE INDEX idx_email ON users(email);
    
    PRINT 'Migration 001: users table created successfully';
END
ELSE
    PRINT 'Migration 001: users table already exists, skipping';
GO
