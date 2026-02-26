using Gym_Management_System.Models;
using Microsoft.EntityFrameworkCore;

namespace Gym_Management_System.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        public DbSet<User> Users { get; set; }
        public DbSet<Trainer> Trainers { get; set; }
        public DbSet<Client> Clients { get; set; }
        public DbSet<ChatRoom> ChatRooms { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        public DbSet<ClientDietPlan> ClientDietPlans { get; set; }
        public DbSet<DietPlan> DietPlans { get; set; }
        public DbSet<DietMeal> DietMeals { get; set; }
        public DbSet<Payment> Payments { get; set; }
        public DbSet<TrainerSubscription> TrainerSubscriptions { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // =========================
            // User → Client / Trainer
            // =========================
            modelBuilder.Entity<Client>()
                .HasOne(c => c.user)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Trainer>()
                .HasOne(t => t.User)
                .WithMany()
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // ChatRoom (Trainer + Client)
            // =========================
            modelBuilder.Entity<ChatRoom>()
                .HasOne(cr => cr.Trainer)
                .WithMany()
                .HasForeignKey(cr => cr.TrainerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ChatRoom>()
                  .HasOne(cr => cr.Trainer)
                  .WithMany(u => u.TrainerChatRooms)
                  .HasForeignKey(cr => cr.TrainerId)
                  .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ChatRoom>()
                .HasOne(cr => cr.Client)
                .WithMany(u => u.ClientChatRooms)
                .HasForeignKey(cr => cr.ClientId)
                .OnDelete(DeleteBehavior.Restrict);


            // =========================
            // ChatMessage → ChatRoom
            // =========================
            modelBuilder.Entity<ChatMessage>()
                .HasOne(cm => cm.ChatRoom)
                .WithMany()
                .HasForeignKey(cm => cm.ChatRoomId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // Payments (Trainer + Client)
            // =========================
            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Trainer)
                .WithMany()
                .HasForeignKey(p => p.TrainerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Payment>()
                .HasOne(p => p.Client)
                .WithMany()
                .HasForeignKey(p => p.ClientId)
                .OnDelete(DeleteBehavior.Restrict);

            // =========================
            // TrainerSubscription (Trainer + Client)
            // =========================
            modelBuilder.Entity<TrainerSubscription>()
                .HasOne(ts => ts.Trainer)
                .WithMany()
                .HasForeignKey(ts => ts.TrainerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TrainerSubscription>()
                .HasOne(ts => ts.Client)
                .WithMany()
                .HasForeignKey(ts => ts.ClientId)
                .OnDelete(DeleteBehavior.Restrict);

            // =========================
            // DietPlan → Trainer
            // =========================
            modelBuilder.Entity<DietPlan>()
                .HasOne(dp => dp.Trainer)
                .WithMany()
                .HasForeignKey(dp => dp.TrainerId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // DietMeal → DietPlan
            // =========================
            modelBuilder.Entity<DietMeal>()
                .HasOne(dm => dm.DietPlan)
                .WithMany()
                .HasForeignKey(dm => dm.DietPlanId)
                .OnDelete(DeleteBehavior.Cascade);

            // =========================
            // ClientDietPlan (Client + DietPlan)
            // =========================
            modelBuilder.Entity<ClientDietPlan>()
                .HasOne(cdp => cdp.Client)
                .WithMany()
                .HasForeignKey(cdp => cdp.ClientId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ClientDietPlan>()
                .HasOne(cdp => cdp.DietPlan)
                .WithMany()
                .HasForeignKey(cdp => cdp.PlanId)
                .OnDelete(DeleteBehavior.Restrict);
        }



    }
}
