-- Migration 002: Create verification_codes table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'verification_codes')
BEGIN
    CREATE TABLE verification_codes (
        id INT IDENTITY(1,1) PRIMARY KEY,
        user_id INT NOT NULL,
        code NVARCHAR(6) NOT NULL,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        expires_at DATETIME2 NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    
    CREATE INDEX idx_user_code ON verification_codes(user_id, code);
    CREATE INDEX idx_expires_at ON verification_codes(expires_at);
    
    PRINT 'Migration 002: verification_codes table created successfully';
END
ELSE
    PRINT 'Migration 002: verification_codes table already exists, skipping';
GO
