using Gym_Management_System.DTO;
using Gym_Management_System.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class DietPlanController : ControllerBase
{
    private readonly IDietPlanService _dietPlanService;

    public DietPlanController(IDietPlanService dietPlanService)
    {
        _dietPlanService = dietPlanService;
    }

    [Authorize(Roles = "Trainer,Admin")]
    [HttpPost]
    public async Task<IActionResult> CreateDietPlan([FromBody] DietPlanDto dietPlan)
    {
        await _dietPlanService.CreateDietPlan(dietPlan);
        return Ok(dietPlan);
    }

    [Authorize(Roles = "Trainer,Admin")]
    [HttpPut]
    public async Task<IActionResult> UpdateDietPlan([FromBody] DietPlanDto dietPlan)
    {
        await _dietPlanService.UpdateDietPlan(dietPlan);
        return Ok(dietPlan);
    }

    [Authorize(Roles = "Trainer,Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteDietPlan(string id)
    {
        await _dietPlanService.DeleteDietPlan(id);
        return Ok();
    }

    [Authorize(Roles = "Trainer,Admin")]
    [HttpPost("{planId}/meal")]
    public async Task<IActionResult> AddMealToPlan(string planId, [FromBody] DietMealDto dietMeal)
    {
        await _dietPlanService.AddMealToPlanAsync(planId, dietMeal);
        return Ok();
    }

    [Authorize(Roles = "Trainer,Admin")]
    [HttpPost("{planId}/assign/{clientId}")]
    public async Task<IActionResult> AssignPlanToClient(string planId, string clientId)
    {
        await _dietPlanService.AssignDietPlanToClient(planId, clientId);
        return Ok();
    }

    [HttpGet("client/{clientId}")]
    public async Task<IActionResult> GetClientPlans(string clientId)
    {
        var plans = await _dietPlanService.GetDietPlans(clientId);
        return Ok(plans);
    }
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll()
    {
        var plans = await _dietPlanService.GetAll();
        return Ok(plans);
    }
}
