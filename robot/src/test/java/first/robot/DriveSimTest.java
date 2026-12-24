package first.robot;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import first.robot.commands.DriveCommands;
import first.robot.generated.TunerConstants;
import first.robot.subsystems.drive.Drive;
import first.robot.subsystems.drive.GyroIOBlank;
import first.robot.subsystems.drive.ModuleIOSim;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.wpilib.command2.CommandScheduler;
import org.wpilib.driverstation.Alliance;
import org.wpilib.hardware.hal.AllianceStationID;
import org.wpilib.hardware.hal.HAL;
import org.wpilib.hardware.hal.RobotMode;
import org.wpilib.math.geometry.Pose2d;
import org.wpilib.simulation.DriverStationSim;

/** Drives the simulated swerve through the same command the driver uses. */
class DriveSimTest {
  private Drive drive;

  @BeforeEach
  void setUp() {
    assertTrue(HAL.initialize());
    CommandScheduler.getInstance().cancelAll();
    CommandScheduler.getInstance().unregisterAllSubsystems();
    drive =
        new Drive(
            new GyroIOBlank(),
            new ModuleIOSim(TunerConstants.FrontLeft),
            new ModuleIOSim(TunerConstants.FrontRight),
            new ModuleIOSim(TunerConstants.BackLeft),
            new ModuleIOSim(TunerConstants.BackRight));
  }

  @AfterEach
  void tearDown() {
    CommandScheduler.getInstance().cancelAll();
    DriverStationSim.setEnabled(false);
    DriverStationSim.notifyNewData();
  }

  private void enable(Alliance alliance) {
    DriverStationSim.setDsAttached(true);
    DriverStationSim.setAllianceStationId(
        alliance == Alliance.BLUE ? AllianceStationID.BLUE_1 : AllianceStationID.RED_1);
    DriverStationSim.setRobotMode(RobotMode.TELEOPERATED);
    DriverStationSim.setEnabled(true);
    DriverStationSim.notifyNewData();
  }

  private void run(double x, double y, double omega, double seconds) {
    CommandScheduler.getInstance()
        .schedule(DriveCommands.joystickDrive(drive, () -> x, () -> y, () -> omega));
    for (int i = 0; i < seconds / Constants.loopPeriodSecs; i++) {
      CommandScheduler.getInstance().run();
    }
  }

  @Test
  void redForwardMovesAwayFromRedWall() {
    enable(Alliance.RED);
    run(1.0, 0.0, 0.0, 2.0);
    Pose2d pose = drive.getPose();
    // Half of 4.73 m/s for 2 s, minus the acceleration phase
    assertEquals(4.5, pose.getX(), 0.7);
    assertEquals(0.0, pose.getY(), 0.05);
  }

  @Test
  void blueForwardMovesAwayFromBlueWall() {
    enable(Alliance.BLUE);
    drive.resetHeading();
    run(1.0, 0.0, 0.0, 2.0);
    Pose2d pose = drive.getPose();
    assertEquals(-4.5, pose.getX(), 0.7);
    assertEquals(0.0, pose.getY(), 0.05);
    assertEquals(180.0, Math.abs(pose.getRotation().getDegrees()), 1.0);
  }

  @Test
  void leftStickMovesLeftAndTurnStickTurnsCounterclockwise() {
    enable(Alliance.RED);
    run(0.0, 1.0, 0.0, 1.0);
    assertTrue(drive.getPose().getY() > 1.0);
    run(0.0, 0.0, 1.0, 0.25);
    assertTrue(drive.getRotation().getDegrees() > 10.0);
  }

  @Test
  void disabledRobotDoesNotMove() {
    enable(Alliance.RED);
    DriverStationSim.setEnabled(false);
    DriverStationSim.notifyNewData();
    run(1.0, 0.0, 0.0, 1.0);
    assertEquals(0.0, drive.getPose().getX(), 0.01);
  }
}
