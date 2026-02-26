namespace Gym_Management_System.DTO
{
    public class ClientDietPlanDto
    {
        public string ClientId { get; set; }
        public string PlanId { get; set; }
        public DateTime StartDate { get; set; } = DateTime.Now;
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; }
    }
}
