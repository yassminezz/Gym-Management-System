public class AuthResponseDto
{
    public string AccessToken { get; set; }
    public string RefreshToken { get; set; }
    public string Role { get; set; } // Add this
    public string Name { get; set; } // Add this
    public string UserId { get; set; }  // Add this
}