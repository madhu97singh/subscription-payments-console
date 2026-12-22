
module.exports = (sequelize, DataTypes) => {
    const AuditLog = sequelize.define("AuditLog", {
        id: {
            type: DataTypes.BIGINT.UNSIGNED,
            autoIncrement: true,
            primaryKey: true
        },
        actor_type: {
            type: DataTypes.STRING(50),
            allowNull: false,
            defaultValue: "system"
        },
        actor_id: {
            type: DataTypes.STRING(100),
            allowNull: true
        },
        action: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        entity_type: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        entity_id: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        before_data: {
            type: DataTypes.JSON,
            allowNull: true
        },
        after_data: {
            type: DataTypes.JSON,
            allowNull: true
        },
        metadata: {
            type: DataTypes.JSON,
            allowNull: true
        }
    }, {
        tableName: "audit_logs",
        timestamps: true,
        underscored: true
    });

    return AuditLog;
};
